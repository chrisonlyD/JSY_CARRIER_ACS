<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="物料类别" prop="materialName">
        <el-input
          v-model="queryParams.materialName"
          placeholder="请输入物料类别"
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
      <!-- <el-col :span="1.5">
        <el-button
        type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
        >修改</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button
        type="primary"
          plain
          icon="el-delete-plus"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
        >删除</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
        type="primary"
          plain
          icon="el-download-plus"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button
        type="primary"
          plain
          icon="el-icon-sort"
          size="mini"
          @click="toggleExpandAll"
        >展开/折叠</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="categoryList" @selection-change="handleSelectionChange"
      v-if="refreshTable"
      row-key="id"
      :default-expand-all="isExpandAll"
      :tree-props="{children: 'children', hasChildren: 'hasChildren'}">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" width="100px"/>
      <!-- <el-table-column label="id" align="center" prop="id" /> -->
      <!-- <el-table-column label="物料名称" align="center" prop="materialName" /> -->
      <el-table-column label="物料类别" align="left" prop="materialName">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.materialName }}</a>
        </template>
        </el-table-column>
      <!-- <el-table-column label="物料尺寸" align="center" prop="materialSize" /> -->
      <!-- <el-table-column label="父级ID" align="center" prop="parentId" />
      <el-table-column label="ID路径" align="center" prop="idPath" /> -->
      <el-table-column label="描述" align="left" prop="bomDesc" width="350px" />
      <el-table-column label="状态" align="left" prop="status" width="350px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <!-- <el-table-column label="备注" align="center" prop="remark" /> -->
      <!-- <el-table-column label="所属公司ID" align="center" prop="companyId" /> -->
      <!-- <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['ccgoy:category:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['ccgoy:category:remove']"
          >删除</el-button>
        </template>
      </el-table-column> -->
    </el-table>



    <!-- 添加或修改物料类别属性表对话框 -->

    <el-dialog center :title="title" :visible.sync="open" width="800px" append-to-body @close="cancel">
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" >确定新增</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm" >保存修改</el-button>
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete1()"     v-hasPermi="['system:material:remove']" >删除</el-button>
          <el-button  type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
        <el-row>
          <el-col :span="24" >
            <el-form-item label="上级节点" prop="parentId" >
              <treeselect v-model="form.parentId" :options="bomOptions" :normalizer="normalizer" placeholder="选择上级节点" >
              </treeselect>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
      <el-col :span="12" >
        <el-form-item label="物料类别" prop="materialName" >
          <!-- <el-select v-model="form.materialCode" clearable placeholder="请输入物料尺寸"  filterable   > -->
            <el-input v-model="form.materialName" placeholder="请输入物料类别"  />
        </el-form-item>
      </el-col>
      <el-col  :span="12">
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in dict.type.sys_normal_disable"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-col>
      <!-- <el-col :span="12" >
        <el-form-item label="物料尺寸" prop="materialSize" >
          <!-- <el-select v-model="form.materialCode" clearable placeholder="请输入物料尺寸"  filterable   > -->
            <!-- <el-input v-model="form.materialSize" placeholder="请输入物料尺寸" />
        </el-form-item>
      </el-col> -->
      </el-row>
        <el-row>
          <!-- <el-col :span="12" > -->
        <!-- <el-form-item label="生效时间" prop="dateRange">
          <el-date-picker
            v-model="form.dateRange"
            style="width: 240px"
            value-format="yyyy-MM-dd"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
        </el-form-item> -->
        <!-- </el-col> -->

      </el-row>
        <el-form-item label="描述" prop="bomDesc">
          <el-input v-model="form.bomDesc" type="text" placeholder="请输入内容"  resize="none"/>
        </el-form-item>
        <!-- <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item> -->
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listCategory, getCategory, delCategory, addCategory, updateCategory } from "@/api/system/category";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  dicts: ['sys_normal_disable','tb_material_type'],
  name: "Category",
  components: { Treeselect },
  data() {
    return {
      dis: false,
      deleteFlag: false,
      addFlag: false,
      showFlag: false,

      // 是否展开，默认全部展开
      isExpandAll: false,
      bomList: [],
      currentDataId: null,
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
       // 部门树选项
       bomOptions: [],
      // 物料类别属性表表格数据
      categoryList: [],
      // 重新渲染表格状态
      refreshTable: true,
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialSize: null,
        materialName: null,
        parentId: null,
        idPath: null,
        bomDesc: null,
        status: null,
        companyId: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
        parentId: [
          { required: true, message: "请选择上级节点", trigger: "blur" }
        ],
        materialName: [
          { required: true, message: "请选择物料NO", trigger: "blur" }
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

    /** 查询物料类别属性表列表 */
    getList() {
      this.loading = true;
      listCategory(this.queryParams).then(response => {
        this.categoryList= this.handleTree(response.rows,"id");
        // this.bomListCode = response.data;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.bomOptions=[];
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        materialSize: null,
        materialName: null,
        parentId: null,
        idPath: null,
        bomDesc: null,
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
    /** 新增按钮操作 */
    handleAdd(row) {
      this.addFlag = true;
      this.showFlag = false;
      this.deleteFlag = false;
       this.getTreeselect();
       this.reset();
      this.open = true;
      this.title = "添加物料类别";
    },
            /** 查询菜单下拉树结构 */
            getTreeselect() {
              listCategory().then(response => {
        for(let i = 0; response.rows.length > i ; i++ ){
            response.rows[i].materialName = response.rows[i].materialName ;
        }
        this.bomOptions = [];
        let bomList = { id: 0, parentId: null, materialName: 'ROOT', children: [] };
        let whTree = this.handleTree(response.rows, "id");
        bomList.children = whTree;
        this.bomOptions.push(bomList);

      });
    },
     /** 转换仓库数据结构 */
     normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.materialName,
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
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.dis = true;
      this.deleteFlag=true;
       this.addFlag = false;
      this.showFlag = true;
      this.getTreeselect();
      this.reset();
      const id = row.id || this.ids
      this.currentDataId = row.id;
      this.open = true;
      this.title = "修改物料类别";
         getCategory(id).then(response =>{
          this.form = response.data;
         });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCategory(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCategory(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认').then(function() {
        return delCategory(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },

    /** 删除按钮操作 */
    handleDelete1(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认').then(function() {
        return delCategory(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {});
    },

    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/category/export', {
        ...this.queryParams
      }, `category_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
