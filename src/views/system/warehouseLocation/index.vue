<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px" @submit.native.prevent>
      <!-- <el-form-item label="仓库NO" prop="parentWarehouseCode" label-width="80px">
        <el-input
          v-model="queryParams.parentWarehouseCode"
          placeholder="请输入仓库NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->

      <el-form-item label="库位编号" prop="warehouseName">
        <el-input
          v-model="queryParams.warehouseName"
          placeholder="请输入库位编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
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
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增</el-button>
      </el-col>

      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="warehouseList"
      row-key="id"
      :default-expand-all="isExpandAll"
      :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
      @selection-change="handleSelectionChange"

    >
      <el-table-column label="序号" align="center" type="index"/>
      <!-- <el-table-column label="上级仓库NO" align="center" prop="topCode" /> -->
      <el-table-column label="上级仓库名称" align="center" prop="topName" />
      <!-- <el-table-column label="仓库NO" align="center" prop="parentWarehouseCode" > -->
      <el-table-column label="仓库名称" align="center" prop="parentName" >


        </el-table-column>
        <el-table-column label="库位编号" align="center" prop="warehouseName" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.warehouseName }}</a>
        </template>
      </el-table-column>
        <!-- <el-table-column label="仓库类型" align="center" prop="warehouseType" >
      </el-table-column> -->
      <el-table-column label="安全下限" align="center" prop="safetyLower" width="100px" />
      <el-table-column label="安全上限" align="center" prop="safetyUpper" width="100px"/>
      <el-table-column label="库位用途" align="center" prop="warehouseAddress" />
      <!-- <el-table-column label="库位描述" align="center" prop="warehouseDesc" /> -->
        <el-table-column label="是否可用" align="center" prop="status">
          <template slot-scope="scope">
            <dict-tag :options="dict.type.sys_inspect" :value="scope.row.status"/>
          </template>
        </el-table-column>
        <el-table-column label="生成时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改仓库对话框 -->
    <el-dialog center :title="title" :visible.sync="open" label-width="45%" append-to-body @close="cancel">
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">生成库位</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12" >
            <el-form-item label="上级仓库" prop="parentId">
              <treeselect v-model="form.parentId" :options="warehouseOptions" :normalizer="normalizer" placeholder="选择上级仓库"  />
            </el-form-item>
          </el-col>
          <el-col :span="12">
              <el-form-item label="库位编号" prop="warehouseName">
                <el-input v-model="form.warehouseName" placeholder="请输入库位编号" :disabled="dis"/>
              </el-form-item>
            </el-col>
        </el-row>

          <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="安全上限" prop="safetyLower">
              <el-input v-model.number="form.safetyLower" placeholder="请输入安全上限" maxlength="20"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="安全下限" prop="safetyUpper">
              <el-input v-model.number="form.safetyUpper" placeholder="请输入安全下限" maxlength="11"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库位用途" prop="warehouseAddress">
              <el-input v-model="form.warehouseAddress" placeholder="请填写库位用途" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否可用">
              <el-radio-group v-model="form.status">
                <el-radio
                  v-for="dict in dict.type.sys_inspect"
                  :key="dict.value"
                  :label="dict.value"
                >{{dict.label}}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

        </el-row>
        <!-- <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="库位描述" prop="warehouseDesc" >
              <el-input v-model="form.warehouseDesc" placeholder="请输入内容" />
            </el-form-item>
          </el-col>
          </el-row> -->
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { getWarehouse, delWarehouse, addWarehouse, updateWarehouse ,handleTreeListWarehouse,listWarehouse1} from "@/api/system/warehouse";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  name: "WarehouseLocation",
  dicts: ['sys_normal_disable','tb_warehouse_type','sys_inspect'],
  components: { Treeselect },
  data() {
    return {
      dis:false,
      warehouseList1:[],
      currentDataId:null,
      deleteFlag:false,
      addFlag:false,
      showFlag: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
       // 部门树选项
       warehouseOptions: [],
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 仓库表格数据
      warehouseList: [],
      // 是否展开，默认全部展开
      isExpandAll: false,
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 重新渲染表格状态
      refreshTable: true,
      // 查询参数
      queryParams: {
        warehouseType: undefined,
        warehouseCode: undefined,
        warehouseName: null,
        status: undefined,
        pageNum: 1,
        pageSize: 10,
        parentWarehouseCode:null,
        parentName:null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
        parentId: [
          { required: true, message: "上级仓库不能为空", trigger: "blur" }
        ],
        warehouseName: [
          { required: true, message: "仓库名称不能为空", trigger: "blur" }
        ],
        warehouseCode: [
          { required: true, message: "仓库NO不能为空", trigger: "blur" }
        ],

        warehouseType: [
          { required: true, message: "仓库类型必须选择", trigger: "blur" }
        ],
        safetyLower: [
          { required: true, message: "仓库上限必须填写", trigger: "blur" },
          { type: 'number', message: '仓库上限必须为数字值'}
        ],
        safetyUpper: [
          { required: true, message: "仓库下限必须填写", trigger: "blur" },
          { type: 'number', message: '仓库下限必须为数字值'}
        ],
      }
    };
  },
  created() {
    this.getList();

  },

  methods: {

    /** 查询仓库列表 */
    getList() {
      this.loading = true;
      listWarehouse1(this.queryParams).then(response => {
        for(let a=0;a<response.rows.length;a++){
            if(response.rows[a].warehouseType=="kw"){
              response.rows[a].warehouseType="库位"
            }
        }
        this.warehouseList =response.rows;
         this.total = response.total;
        this.loading = false;
      });
    },
         /** 查询菜单下拉树结构 */
    getTreeselect() {
      handleTreeListWarehouse().then(response => {
        this.warehouseList1=response.data;
        this.warehouseOptions = [];
         let warehouse = { id: 0, parentId: null, warehouseName: 'ROOT', children: [] };
        let whTree = this.handleTree(response.data, "id");
        warehouse.children = whTree;
        this.warehouseOptions.push(warehouse);
      });
    },
     /** 转换仓库数据结构 */
     normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.warehouseName,
        children: node.children
      };
    },
    /** 展开/折叠操作 */
    toggleExpandAll() {
      this.refreshTable = false;
      this.isExpandAll = !this.isExpandAll;
      this.$nextTick(() => {
        this.refreshTable = true;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.warehouseOptions=[];
      this.warehouseList1=[];
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        warehouseType: null,
        parentId: null,
        parentWarehouseCode: null,
        idPath: null,
        warehouseCode: null,
        warehouseName: null,
        safetyLower: null,
        safetyUpper: null,
        warehouseAddress: null,
        warehouseDesc: null,
        supplyQuota: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    //新增
    handleAdd(row) {
      this.dis = false;
      this.deleteFlag = false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.getTreeselect();
      if (row != undefined) {
        this.form.parentId = row.id;
      }
      this.title = "添加库位";
      this.open = true;
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.dis = true;
      this.deleteFlag=true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      this.getTreeselect();
      const id = row.id || this.ids
      this.currentDataId = id;
      getWarehouse(id).then(response => {
        this.form = response.data;
        this.title = "修改库位";
        this.open = true;

      });
    },
    /** 提交按钮 */
    submitForm() {

      if(this.form.safetyLower <= this.form.safetyUpper){
        this.$modal.msgError("仓库上限小于或等于仓库下限");
        return false;
      }
      if(this.form.parentId==0){
        this.$modal.msgError("请选择具体库区");
        return false;
      }else {
        for(let a=0;a<this.warehouseList1.length;a++){
            if(this.warehouseList1[a].id == this.form.parentId){
                if(this.warehouseList1[a].parentId==0){
                  this.$modal.msgError("请选择具体库区");
                  return false;
                }
            }
        }
      }
      this.form.warehouseType="kw"
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateWarehouse(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.warehouseList1=[];
              this.getList();
            });
          } else {
            addWarehouse(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.warehouseList1=[];
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function() {
        return delWarehouse(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/warehouse/export', {
        ...this.queryParams
      }, `warehouse_${new Date().getTime()}.xlsx`)
    }

  }
};
</script>
<style >
  .el-dialog__body{
    padding-top:0px;
  }
</style>
