<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="组件编号/名称" prop="packingMaterialAssemblyCode" label-width="120px">
        <el-input v-model="queryParams.packingMaterialAssemblyCode" placeholder="请输入包材组件编号/包材组件名称描述" clearable
                  @keyup.enter.native="handleQuery" />
      </el-form-item>
<!--      <el-form-item label="载具状态" prop="materialStatus">-->
<!--        <el-select-->
<!--          v-model="queryParams.materialStatus"-->
<!--          placeholder="载具状态"-->
<!--          clearable-->
<!--          style="width: 200px"-->
<!--        >-->
<!--          <el-option key="0" label="停用" value="0" />-->
<!--          <el-option key="1" label="启用" value="1" />-->
<!--        </el-select>-->
<!--      </el-form-item>-->
      <el-form-item label="更新时间">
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
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
                   v-hasPermi="['group:stowage:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete1"
          v-hasPermi="['group:stowage:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport">导入</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport"
                   v-hasPermi="['group:stowage:export']">导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="组件NO" align="center" prop="packingMaterialAssemblyCode"  width="150px" fixed="left">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.packingMaterialAssemblyCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="组件名称描述" align="left" prop="packingMaterialAssemblyName" min-width="400px" fixed="left" />
      <el-table-column label="物料组" align="center" prop="packingMaterialGroup" />
      <el-table-column label="是否上载具" align="center" prop="vehicleOnlineStatus">
        <template slot-scope="scope">
        <span v-if="scope.row.vehicleOnlineStatus==='0'" type="warning" >否</span>
        <span v-if="scope.row.vehicleOnlineStatus==='1'" type="success" >是</span>
        </template>
      </el-table-column>
      <el-table-column label="载具编码" align="center" prop="vehicleEncoded" />

      <el-table-column label="最小包装单位编码" align="center" prop="packingUnitCode" />
      <el-table-column label="最小包装单位名称" align="center" prop="packingUnitName" />
      <el-table-column label="最小包装单位数量" align="center" prop="packingMinQuantity" />
      <el-table-column label="每托关联最大包装件数" align="center" prop="maxPackingNum" />
      <el-table-column label="单层数量" align="center" prop="perTierQuantity" />
      <el-table-column label="层数" align="center" prop="tiersNum" />

      <el-table-column label="底板数量" align="center" prop="bottomNum" />
      <el-table-column label="隔板数量" align="center" prop="middleNum" />
      <el-table-column label="顶板数量" align="center" prop="topNum" />

      <el-table-column label="载具满载长" align="center" prop="stowageFullLength" />
      <el-table-column label="载具满载宽" align="center" prop="stowageFullWidth" />
      <el-table-column label="载具满载高" align="center" prop="stowageFullHeight" />
      <el-table-column label="整托数量" align="center" prop="stowageNumber" />
      <el-table-column label="启用物流" align="center" prop="openLogistics" >
        <template slot-scope="scope">
          <span v-if="scope.row.openLogistics==='0'" type="warning" >否</span>
          <span v-if="scope.row.openLogistics==='1'" type="success" >是</span>
        </template>
      </el-table-column>
      <el-table-column label="操作人" align="center" prop="createBy" width="100"/>
<!--      <el-table-column label="载具状态" align="center" prop="materialStatus" fixed="right">-->
<!--        <template v-slot="scope">-->
<!--          <el-tag v-if="scope.row.materialStatus=='0'" type="danger" >停用</el-tag>-->
<!--          <el-tag v-if="scope.row.materialStatus=='1'" type="success" >启用</el-tag>-->
<!--        </template>-->
<!--      </el-table-column>-->
<!--      <el-table-column label="公式ID" align="left" prop="calcRuleId" min-width="60px" fixed="right" />-->
<!--      <el-table-column label="载具计算公式" align="left" prop="calcFormulaTitle" min-width="100px" fixed="right"/>-->
      <el-table-column label="载具计算公式" align="left" prop="ruleFormula" min-width="180px" fixed="right">
        <template v-slot="scope">
          <el-tooltip :content="scope.row.ruleFormula" placement="left" effect="light" >
          <span>{{ scope.row.calcRuleId+"/"+scope.row.calcFormulaTitle }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
<!--      <el-table-column label="公式描述" align="left" prop="ruleDesc" min-width="150px" fixed="right"/>-->
      <el-table-column label="更新时间" align="center" prop="updateTime" width="140px" fixed="right">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.updateTime) }}</span>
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
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini"
                     @click="submitForm">生成装载方案基础数据</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
                     @click="handleDelete()">删除</el-button>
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
                <el-option key="1" label="是" value="1" />
                <el-option key="0" label="否" value="0" />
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
            <el-form-item label="层数" prop="tiersNum" label-width="120px">
              <el-input v-model="form.tiersNum" placeholder="请输入层数" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具单层数量" prop="perTierQuantity" label-width="120px">
              <el-input v-model="form.perTierQuantity" placeholder="请输入载具单层数量" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小包装单位数量" prop="packingMinQuantity" label-width="120px">
              <el-input v-model="form.packingMinQuantity" placeholder="请输入最小包装单位数量" style="width:220px" />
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
            <el-form-item label="底板数量" prop="bottomNum" label-width="120px">
              <el-input v-model="form.bottomNum" placeholder="请输入底板数量" style="width:220px" />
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
              <el-input v-model="form.stowageFullLength" placeholder="请输入载具满载长" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具满载宽" prop="stowageFullWidth" label-width="120px">
              <el-input v-model="form.stowageFullWidth" placeholder="请输入载具满载宽" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="载具满载高" prop="stowageFullHeight" label-width="120px">
              <el-input v-model="form.stowageFullHeight" placeholder="请输入载具满载高" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具整托数量" prop="stowageNumber" label-width="120px">
              <el-input v-model="form.stowageNumber" placeholder="请输入载具整托数量" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否启用物流" prop="materialStatus" label-width="120px">
              <el-select v-model="form.openLogistics" placeholder="是否启用物流" style="width:220px" clearable>
                <el-option key="1" label="是" value="1" />
                <el-option key="0" label="否" value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
<!--            <el-form-item label="载具状态" prop="materialStatus" label-width="120px">-->
<!--              <el-select v-model="form.materialStatus" placeholder="请选择启用状态" style="width:220px">-->
<!--                <el-option key="0" label="停用" value="0" />-->
<!--                <el-option key="1" label="启用" value="1" />-->
<!--              </el-select>-->
<!--            </el-form-item>-->
            <el-form-item label="计算公式" prop="calcRuleId" label-width="120px">
              <el-select v-model="form.calcRuleId" placeholder="请选择计算公式" style="width:220px">
                  <el-option
                    v-for="dict in calcRuleDataList"
                    :key="dict.id"
                    :label="dict.formulaTitle"
                    :value="dict.id"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <br>
    </el-dialog>




    <!-- 包材主数据导入对话框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
                 :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
                 :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" checked onclick="return false" /> 是否更新已经存在的数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
                   @click="exportTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="cancelFiles">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listGroupStowage , getGroupStowage, delGroupStowage, addGroupStowage, updateGroupStowage,listPageCalcRule,listTotalCalcRule,getCalcRuleById } from "@/api/system/groupStowage";
import { getToken } from "@/utils/auth";

export default {
  name: "GroupStowage",
  dicts: ['sys_normal_disable'],
  data() {
    return {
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
      //计算公式列表
      calcRuleDataList:[],
      // 包材组件基础数据表格数据
      dataList: [],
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
        packingMinQuantity: null,//最小包装单位数量
        maxPackingNum: null,
        perTierQuantity: null,//单层数量
        tiersNum: null,//层数
        bottomNum: null,
        middleNum: null,
        topNum: null,

        stowageFullLength: null,//载具满载长
        stowageFullWidth: null,//载具满载宽
        stowageFullHeight: null,//载具满载高
        stowageNumber:null,//载具整托数量
        materialStatus:null,

        status: null,
        companyId: null
      },
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        // 是否更新已经存在的用户数据
        updateSupport: 1,
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken() },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/system/tbGroupStowage/importData"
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
    this.getListCalcRule();
    this.getList();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },
    /** 查询装载组件基础数据列表 */
    getList() {
      this.loading = true;
      listGroupStowage(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.dataList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
      });
    },
    /** 查询计算公式列表 */
    getListCalcRule() {
      let params = {}
      listTotalCalcRule(params).then(response => {
        this.calcRuleDataList = response.data;
      }).catch(() => {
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
        vehicleOnlineStatus: "1",
        packingUnitCode: null,
        packingUnitName: null,
        packingMinQuantity: null,//最小包装单位数量
        maxPackingNum: null,//每托关联最大包装件数
        perTierQuantity: null,//单层数量
        TiersNum: null,//层数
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
        materialStatus: "1"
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
      this.title = "添加装载组件基础数据";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.dis = true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      const id = row.id || this.ids
      this.currentDataId = id;
      getGroupStowage(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改装载组件基础数据";
      });

    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateGroupStowage(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          } else {
            this.form.status="0";
            addGroupStowage(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete1(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delGroupStowage(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(() => {});
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function () {
        return delGroupStowage(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.cancel();
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/tbGroupStowage/export', {
        ...this.queryParams
      }, `包材组件数据(GF)_${new Date().getTime()}.xlsx`)
    },









    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "装载主数据导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    exportTemplate() {
      this.download('system/tbGroupStowage/exportTemplate', {
      }, `装载主数据模版_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
      this.getList();
    },
    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    },
    //取消清除文件
    cancelFiles(){
      this.upload.open = false;
      this.$refs.upload.clearFiles();
    }
  }
};
</script>
