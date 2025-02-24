<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="组件编号/名称" prop="packingMaterialAssemblyCode" label-width="120px">
        <el-input v-model="queryParams.packingMaterialAssemblyCode" placeholder="请输入包材组件编号/包材组件名称描述" clearable
                  @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="载具状态" prop="materialStatus">
        <el-select
          v-model="queryParams.materialStatus"
          placeholder="载具状态"
          clearable
          style="width: 240px"
        >
          <el-option key="0" label="停用" value="0" />
          <el-option key="1" label="启用" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="同步状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="同步状态"
          clearable
          style="width: 240px"
        >
          <el-option
            v-for="dict in dict.type.packaging_synchronization_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
                        range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-success"
          size="mini"
          @click="submitForm"
          :disabled="multiple"
        >批量同步到SRM</el-button>
      </el-col>

      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>


    <el-table v-loading="loading" :data="assemblyList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="组件NO" align="center" prop="packingMaterialAssemblyCode"  width="200">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.packingMaterialAssemblyCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="组件名称描述" align="left" prop="packingMaterialAssemblyName" min-width="500px"/>

      <el-table-column label="物料组" align="center" prop="packingMaterialGroup" />
      <el-table-column label="是否上载具" align="center" prop="vehicleOnlineStatus" />
      <el-table-column label="载具编码" align="center" prop="vehicleEncoded" />

      <el-table-column label="最小包装单位编码" align="center" prop="packingUnitCode" />
      <el-table-column label="最小包装单位名称" align="center" prop="packingUnitName" />
      <el-table-column label="最小包装单位数量" align="center" prop="packingQuantity" />
      <el-table-column label="每托关联最大包装件数" align="center" prop="maxPackingNum" width="170" />
      <el-table-column label="载具单层数量" align="center" prop="perQuantity" width="100"/>
      <el-table-column label="载具层数" align="center" prop="packingNum" />

      <el-table-column label="底板数量" align="center" prop="bottomNum"  width="100"/>
      <el-table-column label="隔板数量" align="center" prop="middleNum"  width="100"/>
      <el-table-column label="顶板数量" align="center" prop="topNum"  width="100"/>

      <el-table-column label="载具满载长" align="center" prop="stowageFullLength"  width="100"/>
      <el-table-column label="载具满载宽" align="center" prop="stowageFullWidth"  width="100"/>
      <el-table-column label="载具满载高" align="center" prop="stowageFullHeight"  width="100"/>
      <el-table-column label="整托数量" align="center" prop="stowageNumber"  width="100"/>
      <el-table-column label="载具状态" align="center" prop="materialStatus" fixed="right">
        <template slot-scope="scope">
          <!--          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.materialStatus"/>-->
          <el-tag v-if="scope.row.materialStatus=='0'" type="danger" >停用</el-tag>
          <el-tag v-if="scope.row.materialStatus=='1'" type="success" >启用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="启用物流" align="center" prop="openLogistics" />
      <el-table-column label="同步状态" align="center" prop="status" fixed="right">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.packaging_synchronization_status" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="操作人" align="center" prop="createBy"width="100"/>
      <el-table-column label="操作时间" align="center" prop="createTime" width="160" fixed="right">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                @pagination="getList" />

    <!-- 添加或修改包材组件基础数据对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="组件名称描述" prop="packingMaterialAssemblyName" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyName" placeholder="请输入组件名称" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyCode" placeholder="请输入组件NO" :disabled="dis" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小包装单位编码" prop="packingUnitCode" label-width="120px">
              <el-input v-model="form.packingUnitCode" placeholder="计数单位" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最小包装单位名称" prop="packingUnitName" label-width="120px">
              <el-input v-model="form.packingUnitName" placeholder="请输入单位名称" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料组" prop="packingMaterialGroup" label-width="120px">
              <el-input v-model="form.packingMaterialGroup" placeholder="请输入物料组" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否上载具" prop="vehicleOnlineStatus" label-width="120px">
<!--              <el-input v-model="form.vehicleOnlineStatus" placeholder="请选择是否上载具" style="width:220px" />-->
              <el-select v-model="form.vehicleOnlineStatus" placeholder="是否启用物流" style="width:220px" clearable>
                <el-option key="是" label="是" value="是" />
                <el-option key="否" label="否" value="否" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具编码" prop="vehicleEncoded" label-width="120px">
              <el-input v-model="form.vehicleEncoded" placeholder="请输入载具编码" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="每托包装件数" prop="maxPackingNum" label-width="120px">
              <el-input v-model="form.maxPackingNum" placeholder="请输入每托包装件数(max)" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="载具层数" prop="packingNum" label-width="120px">
              <el-input v-model="form.packingNum" placeholder="请输入载具层数" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具单层数量" prop="perQuantity" label-width="120px">
              <el-input v-model="form.perQuantity" placeholder="请输入载具单层数量" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小包装单位数量" prop="packingQuantity" label-width="120px">
              <el-input v-model="form.packingQuantity" placeholder="请输入最小包装单位数量" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="顶板数量" prop="topNum" label-width="120px">
              <el-input v-model="form.topNum" placeholder="请输入顶板数量" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="地板数量" prop="bottomNum" label-width="120px">
              <el-input v-model="form.bottomNum" placeholder="请输入地板数量" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="隔板数量" prop="middleNum" label-width="120px">
              <el-input v-model="form.middleNum" placeholder="请输入隔板数量" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="载具满载长" prop="stowageFullLength" label-width="120px">
              <el-input v-model="form.stowageFullLength" placeholder="请输入地板数量" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具满载宽" prop="stowageFullWidth" label-width="120px">
              <el-input v-model="form.stowageFullWidth" placeholder="请输入隔板数量" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="载具满载高" prop="stowageFullHeight" label-width="120px">
              <el-input v-model="form.stowageFullHeight" placeholder="请输入地板数量" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具整托数量" prop="stowageNumber" label-width="120px">
              <el-input v-model="form.stowageNumber" placeholder="请输入隔板数量" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否启用物流" prop="materialStatus" label-width="120px">
              <el-select v-model="form.openLogistics" placeholder="是否启用物流" style="width:220px" clearable>
                <el-option key="是" label="是" value="是" />
                <el-option key="否" label="否" value="否" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具状态" prop="materialStatus" label-width="120px">
              <el-select v-model="form.materialStatus" placeholder="请选择启用状态" style="width:220px">
                <!--            <el-option-->
                <!--              v-for="dict in dict.type.sys_normal_disable"-->
                <!--              :key="dict.value"-->
                <!--              :label="dict.label"-->
                <!--              :value="dict.value"></el-option>-->
                <el-option key="0" label="停用" value="0" />
                <el-option key="1" label="启用" value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <br>
    </el-dialog>
  </div>
</template>

<script>
import { listAssembly, getAssembly, delAssembly, addAssembly, updateAssembly,pickingmata } from "@/api/system/packing/assembly";

export default {
  name: "PackagingSrm",
  dicts: ['packaging_synchronization_status','sys_normal_disable'],
  data() {
    return {
      list:[],
      dis:false,
      addFlag: false,
      showFlag: false,
      currentDataId: null,
      dateRange: [],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 包材组件基础数据表格数据
      assemblyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        dateRange: [],
        pageNum: 1,
        pageSize: 10,
        packingMaterialAssemblyCode: null,
        packingMaterialAssemblyName: null,

        packingMaterialGroup: null,//物料组
        vehicleOnlineStatus: null,//是否上载具
        vehicleEncoded: null,//载具编码
        openLogistics: null,//是否启用物流

        packingUnitCode: null,
        packingUnitName: null,
        packingQuantity: null,
        maxPackingNum: null,
        perQuantity: null,
        packingNum: null,
        bottomNum: null,
        middleNum: null,
        topNum: null,

        stowageFullLength: null,//载具满载长
        stowageFullWidth: null,//载具满载宽
        stowageFullHeight: null,//载具满载高
        stowageNumber:null,//载具整托数量
        materialStatus:null,

        status: null,
        companyId: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        packingMaterialAssemblyCode: [
          { required: true, message: "组件NO不能为空", trigger: "blur" }
        ],
        packingMaterialAssemblyName: [
          { required: true, message: "组件名称描述不能为空", trigger: "blur" }
        ],

      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },
    /** 查询包材组件基础数据列表 */
    getList() {
      this.loading = true;
      listAssembly(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.assemblyList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        packingMaterialAssemblyCode: null,
        packingMaterialAssemblyName: null,
        packingUnitCode: null,
        packingUnitName: null,
        maxPackingNum: null,
        perQuantity: null,
        packingNum: null,
        packingQuantity: null,
        bottomNum: null,
        middleNum: null,
        topNum: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        materialStatus:"0"
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.list=selection;
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.dis = false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "添加包材组件基础数据";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.dis = true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      const id = row.id || this.ids
      this.currentDataId = id;
      getAssembly(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "包材组件基础数据详情";
      });

    },
    /** 提交按钮 */
    submitForm() {
      this.$modal.confirm('是否确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          pickingmata(this.list).then(response => {
            if(response.data.status === 0){
              this.$modal.msgSuccess(response.data.msg);
            }else if(response.data.status === 1){
              this.$message.error(response.data.msg)
            }

            this.getList();
            this.$nextTick(()=>{
              this.$refs.table.clearSelection(); //清除之前的选中状态
            })
          });
        }).catch(() => {
      });

    },
    /** 删除按钮操作 */
    handleDelete1(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delAssembly(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function () {
        return delAssembly(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/packing/assembly/export', {
        ...this.queryParams
      }, `assembly_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
